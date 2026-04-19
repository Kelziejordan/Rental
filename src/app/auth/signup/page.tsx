"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: name },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setSuccess(true);
      setLoading(false);
    }
  }

  if (success) {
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
        <div style={{ width: "100%", maxWidth: "26rem", textAlign: "center" }}>
          <span className="label-bronze">ARGUS</span>
          <h1 className="display-md" style={{ marginTop: "0.5rem", marginBottom: "1rem" }}>
            Check your email
          </h1>
          <div className="surface" style={{ padding: "2rem" }}>
            <p
              style={{
                color: "var(--text-secondary)",
                fontFamily: "'Barlow', sans-serif",
                lineHeight: 1.6,
              }}
            >
              A confirmation link has been sent to{" "}
              <span style={{ color: "var(--bronze)" }}>{email}</span>. Click the
              link to activate your account.
            </p>
          </div>
          <p
            style={{
              marginTop: "1.5rem",
              color: "var(--text-muted)",
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "0.75rem",
            }}
          >
            <Link
              href="/auth/login"
              style={{ color: "var(--bronze)", textDecoration: "none" }}
            >
              Back to sign in
            </Link>
          </p>
        </div>
      </div>
    );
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
            Create Account
          </h1>
          <p
            style={{
              marginTop: "0.75rem",
              color: "var(--text-secondary)",
              fontFamily: "'Barlow', sans-serif",
              fontSize: "0.9rem",
            }}
          >
            Start running professional inspections today.
          </p>
        </div>

        <div className="surface" style={{ padding: "2rem" }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div>
                <label className="field-label" htmlFor="name">
                  Your Name
                </label>
                <input
                  id="name"
                  type="text"
                  className="field-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                  placeholder="Jane Smith"
                />
              </div>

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
                  autoComplete="new-password"
                  placeholder="8+ characters"
                  minLength={8}
                />
              </div>

              {error && <div className="alert-error">{error}</div>}

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? "Creating account…" : "Create Account"}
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
          Already have an account?{" "}
          <Link
            href="/auth/login"
            style={{ color: "var(--bronze)", textDecoration: "none" }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
