"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { Avatar, Field, Logo } from "@/components/ui";
import { CITIES } from "@/lib/constants";

type Mode = "login" | "signup";

type DemoAccount = {
  id: string;
  name: string;
  email: string;
  skill: string;
  city: string;
  isDemoUser: boolean;
};

export default function LoginClient({
  accounts,
}: {
  accounts: DemoAccount[];
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("ira.menon@cueva.in");
  const [password, setPassword] = useState("cueva123");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Mumbai");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const demoHint = useMemo(
    () => accounts.find((a) => a.isDemoUser) ?? accounts[0],
    [accounts],
  );

  const switchMode = (next: Mode) => {
    setMode(next);
    setError("");
    if (next === "signup") {
      setEmail("");
      setPassword("");
      setName("");
      setPhone("");
    } else if (demoHint) {
      setEmail(demoHint.email);
      setPassword("cueva123");
    }
  };

  const fillDemo = (account: DemoAccount) => {
    setMode("login");
    setEmail(account.email);
    setPassword("cueva123");
    setError("");
  };

  const onLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Login failed");
      router.push("/discover");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setBusy(false);
    }
  };

  const onSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Add your name / artist name to continue.");
      return;
    }
    if (!email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      // stash basics so onboarding can finish the musician profile under this account
      sessionStorage.setItem(
        "cueva_signup",
        JSON.stringify({ name, email, password, phone, city }),
      );
      router.push("/onboarding?from=signup");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start signup");
      setBusy(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100dvh-4rem)] overflow-hidden">
      <div className="aurora opacity-70" />
      <div className="grid-lines absolute inset-0" />

      <div className="relative mx-auto grid w-full max-w-5xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-16">
        <div className="rise hidden lg:block">
          <Logo size="lg" />
          <h1 className="mt-6 text-4xl leading-tight font-semibold tracking-tight text-white">
            Sign in to find your next{" "}
            <span className="bg-gradient-to-r from-neutral-200 via-accent-soft to-accent bg-clip-text text-transparent">
              collaborator
            </span>
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-6 text-muted">
            Create a free Cueva account, build your musician profile, and start
            sending structured collab invites across India.
          </p>

          <div className="mt-8 space-y-3">
            {[
              "One profile for skill, genre, city & availability",
              "Browse talent and filter what you actually need",
              "Contact unlocks only after an invite is accepted",
            ].map((line) => (
              <div key={line} className="flex items-start gap-3 text-sm text-white/80">
                <span className="mt-0.5 grid h-5 w-5 place-items-center rounded-full bg-accent/15 text-[11px] font-bold text-accent-soft">
                  ✓
                </span>
                {line}
              </div>
            ))}
          </div>

          {accounts.length > 0 && (
            <div className="mt-10">
              <p className="mb-3 text-xs font-semibold tracking-[0.16em] text-faint uppercase">
                Try a demo account
              </p>
              <div className="flex flex-col gap-2">
                {accounts.slice(0, 4).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => fillDemo(a)}
                    className="card card-hover flex items-center gap-3 p-3 text-left"
                  >
                    <Avatar name={a.name} size={36} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-white">
                        {a.name}
                        {a.isDemoUser && (
                          <span className="ml-2 rounded bg-accent/15 px-1.5 py-px text-[10px] font-semibold text-accent-soft">
                            DEMO
                          </span>
                        )}
                      </span>
                      <span className="block truncate text-[11px] text-faint">
                        {a.email} · {a.skill} · {a.city}
                      </span>
                    </span>
                    <span className="text-xs text-accent-soft">Use →</span>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-faint">
                Demo password for seeded accounts:{" "}
                <code className="text-white/80">cueva123</code>
              </p>
            </div>
          )}
        </div>

        <div className="rise" style={{ animationDelay: "80ms" }}>
          <div className="mb-5 flex items-center justify-between lg:hidden">
            <Logo />
            <Link href="/discover" className="text-xs text-muted hover:text-white">
              Browse first →
            </Link>
          </div>

          <div className="card overflow-hidden">
            <div className="grid grid-cols-2 border-b border-line">
              {(
                [
                  { key: "login", label: "Log in" },
                  { key: "signup", label: "Create profile" },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => switchMode(t.key)}
                  className={`py-3.5 text-sm font-semibold transition ${
                    mode === t.key
                      ? "bg-accent/10 text-white"
                      : "text-faint hover:text-white"
                  }`}
                >
                  {t.label}
                  {mode === t.key && (
                    <span className="mx-auto mt-1 block h-0.5 w-10 rounded-full bg-accent" />
                  )}
                </button>
              ))}
            </div>

            <div className="p-5 sm:p-7">
              {mode === "login" ? (
                <form onSubmit={onLogin} className="flex flex-col gap-4">
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight text-white">
                      Welcome back
                    </h2>
                    <p className="mt-1 text-sm text-muted">
                      Log in to manage invites and your public profile.
                    </p>
                  </div>

                  <Field label="Email">
                    <input
                      className="field"
                      type="email"
                      autoComplete="email"
                      placeholder="you@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </Field>
                  <Field label="Password">
                    <input
                      className="field"
                      type="password"
                      autoComplete="current-password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </Field>

                  {error && <ErrorBox message={error} />}

                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-primary mt-1 w-full rounded-xl py-3 text-[15px] disabled:opacity-60"
                  >
                    {busy ? "Signing in…" : "Log in"}
                  </button>

                  <p className="text-center text-xs text-faint">
                    New here?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("signup")}
                      className="font-medium text-accent-soft hover:underline"
                    >
                      Create a profile
                    </button>
                  </p>
                </form>
              ) : (
                <form onSubmit={onSignup} className="flex flex-col gap-4">
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight text-white">
                      Create your account
                    </h2>
                    <p className="mt-1 text-sm text-muted">
                      Start with the basics — you&apos;ll build the full musician
                      profile next.
                    </p>
                  </div>

                  <Field label="Name / artist name">
                    <input
                      className="field"
                      placeholder="e.g. Ira Menon"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoFocus
                      required
                    />
                  </Field>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Email">
                      <input
                        className="field"
                        type="email"
                        autoComplete="email"
                        placeholder="you@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </Field>
                    <Field label="Phone (WhatsApp)">
                      <input
                        className="field"
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </Field>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="City">
                      <select
                        className="field"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                      >
                        {CITIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Password">
                      <input
                        className="field"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Min. 6 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                      />
                    </Field>
                  </div>

                  {error && <ErrorBox message={error} />}

                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-primary mt-1 w-full rounded-xl py-3 text-[15px] disabled:opacity-60"
                  >
                    {busy ? "Continuing…" : "Continue to profile builder"}
                  </button>

                  <p className="text-center text-xs text-faint">
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="font-medium text-accent-soft hover:underline"
                    >
                      Log in
                    </button>
                  </p>
                </form>
              )}
            </div>
          </div>

          {mode === "login" && accounts.length > 0 && (
            <div className="mt-4 lg:hidden">
              <p className="mb-2 text-xs font-semibold tracking-[0.14em] text-faint uppercase">
                Quick demo login
              </p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {accounts.slice(0, 4).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => fillDemo(a)}
                    className="chip shrink-0"
                  >
                    {a.name.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <p className="rounded-xl border border-hot/40 bg-hot/10 px-3 py-2 text-xs text-hot">
      {message}
    </p>
  );
}
