"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--granite-950)",
        padding: "1.5rem",
      }}
    >
      <div style={{ width: "100%", maxWidth: "26rem" }}>
        <div style={{ marginBottom: "2.5rem" }}>
          <span className="label-bronze">ARGUS</span>
          <h1 className="display-lg" style={{ marginTop: "0.5rem" }}>
            Sign In
          </h1>
          <p
            style={{
              marginTop: "0.75rem",
              color: "var(--text-secondary)",
              fontFamily: "'Barlow', sans-serif",
              fontSize: "0.9rem",
            }}
          >
            Professional inspection, AI-powered analysis.
          </p>
        </div>

        <div className="surface" style={{ padding: "2rem" }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div>
                <label className="field-label" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  className="field-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="field-label" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  className="field-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                />
              </div>

              {error && <div className="alert-error">{error}</div>}

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? "Signing in…" : "Sign In"}
              </button>
            </div>
          </form>
        </div>

        <p
          style={{
            marginTop: "1.5rem",
            textAlign: "center",
            color: "var(--text-muted)",
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "0.75rem",
          }}
        >
          No account?{" "}
          <Link
            href="/auth/signup"
            style={{ color: "var(--bronze)", textDecoration: "none" }}
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
