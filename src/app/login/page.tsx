"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ThemeSelector } from "@/components/ThemeSelector";
import { FormFieldRow } from "@/components/FormFieldRow";
import { EqualizerBars, IconTicket } from "@/components/concert-ui";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();

    if (mode === "signup") {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });
      setLoading(false);
      if (signUpError) {
        setError(signUpError.message);
        return;
      }
      setMessage(
        "Account created! If email confirmation is on, check your inbox. Otherwise, log in below."
      );
      setMode("login");
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    router.push("/app");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/30 via-base-200 to-secondary/30 flex flex-col">
      <div className="relative overflow-hidden flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary/20 blur-3xl"
          aria-hidden
        />
        <div
          className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-secondary/20 blur-3xl"
          aria-hidden
        />

        <div className="relative z-10 text-center max-w-2xl mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary mb-2">
            Welcome
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold flex items-center justify-center gap-3 flex-wrap">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/20 text-primary ring-2 ring-primary/30">
              <IconTicket className="h-7 w-7" />
            </span>
            Concert Cost Tracker
          </h1>
          <div className="flex justify-center mt-3">
            <EqualizerBars className="scale-125" />
          </div>
          <p className="text-base-content/70 mt-4 text-lg">
            Remember every show, every dollar, and how much fun you had — all
            in one place.
          </p>
        </div>

        <div className="relative z-10 w-full max-w-md">
          <div className="card ticket-card bg-base-100/95 backdrop-blur shadow-xl border border-base-300">
            <div className="card-body gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h2 className="card-title text-xl">
                  {mode === "login" ? "Welcome back" : "Create your account"}
                </h2>
                <ThemeSelector className="max-w-[140px]" />
              </div>

              <p className="text-sm text-base-content/70 -mt-2">
                {mode === "login"
                  ? "Log in to see your concerts and dashboard."
                  : "Sign up to start tracking your concert adventures."}
              </p>

              {message && (
                <div role="alert" className="alert alert-info text-sm">
                  <span>{message}</span>
                </div>
              )}
              {error && (
                <div role="alert" className="alert alert-error text-sm">
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <FormFieldRow label="Email" htmlFor="email">
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    className="input input-bordered w-full"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </FormFieldRow>
                <FormFieldRow label="Password" htmlFor="password">
                  <input
                    id="password"
                    type="password"
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    className="input input-bordered w-full"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </FormFieldRow>

                <button
                  type="submit"
                  className="btn btn-primary w-full"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="loading loading-spinner loading-sm" />
                  ) : mode === "login" ? (
                    "Log in"
                  ) : (
                    "Sign up"
                  )}
                </button>
              </form>

              <p className="text-center text-sm">
                {mode === "login" ? (
                  <>
                    New here?{" "}
                    <button
                      type="button"
                      className="link link-primary"
                      onClick={() => {
                        setMode("signup");
                        setError(null);
                      }}
                    >
                      Create an account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      className="link link-primary"
                      onClick={() => {
                        setMode("login");
                        setError(null);
                      }}
                    >
                      Log in
                    </button>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
