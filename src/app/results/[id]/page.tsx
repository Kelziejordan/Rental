"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Inspection, ArgusEvaluation } from "@/types/database";

type Phase = "loading" | "ready" | "error";

function RiskBadge({ risk }: { risk: string }) {
  const styles: Record<string, { bg: string; border: string; color: string }> = {
    low: {
      bg: "rgba(75,138,106,0.12)",
      border: "var(--success)",
      color: "var(--success)",
    },
    medium: {
      bg: "rgba(138,122,75,0.12)",
      border: "var(--warning)",
      color: "#C8B878",
    },
    high: {
      bg: "rgba(138,75,75,0.12)",
      border: "var(--danger)",
      color: "#C48888",
    },
  };
  const s = styles[risk] ?? styles.medium;
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.5rem",
        padding: "0.4rem 0.9rem",
        background: s.bg,
        border: `1px solid ${s.border}`,
      }}
    >
      <div
        style={{
          width: "6px",
          height: "6px",
          borderRadius: "50%",
          background: s.color,
        }}
      />
      <span
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: "0.65rem",
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: s.color,
        }}
      >
        {risk} risk
      </span>
    </div>
  );
}

function ScoreGauge({ score }: { score: number }) {
  const pct = Math.round(score * 100);
  const color =
    pct >= 75
      ? "var(--success)"
      : pct >= 40
      ? "var(--warning)"
      : "var(--danger)";

  return (
    <div style={{ textAlign: "center" }}>
      <p
        style={{
          fontFamily: "'Barlow Condensed', sans-serif",
          fontWeight: 700,
          fontSize: "4.5rem",
          lineHeight: 1,
          color,
          letterSpacing: "-0.02em",
        }}
      >
        {pct}
      </p>
      <p
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: "0.6rem",
          color: "var(--text-muted)",
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          marginTop: "0.25rem",
        }}
      >
        Condition Score
      </p>
      <div
        style={{
          width: "100%",
          height: "3px",
          background: "var(--granite-700)",
          marginTop: "0.75rem",
          position: "relative",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            background: color,
            transition: "width 0.6s ease",
          }}
        />
      </div>
    </div>
  );
}

function SeverityIcon({ severity }: { severity: string }) {
  if (severity === "CRITICAL" || severity === "high")
    return <span style={{ color: "#C48888" }}>●</span>;
  if (severity === "MODERATE" || severity === "medium")
    return <span style={{ color: "#C8B878" }}>●</span>;
  return <span style={{ color: "var(--text-muted)" }}>●</span>;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatFieldKey(key: string) {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatValue(v: unknown): string {
  if (v === null || v === undefined) return "—";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  return String(v);
}

export default function ResultsPage() {
  const params = useParams<{ id: string }>();
  const [phase, setPhase] = useState<Phase>("loading");
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function load() {
      // Try localStorage first
      const local = localStorage.getItem(`inspection_${params.id}`);
      if (local) {
        const parsed: Inspection = JSON.parse(local);
        setInspection(parsed);
        setPhase("ready");
        return;
      }

      // Fetch from Supabase (works for publicly shared links)
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("inspections")
          .select("*")
          .eq("id", params.id)
          .single();

        if (error || !data) {
          setErrorMsg("Inspection report not found.");
          setPhase("error");
          return;
        }

        setInspection(data as Inspection);
        setPhase("ready");
      } catch {
        setErrorMsg("Failed to load report.");
        setPhase("error");
      }
    }
    load();
  }, [params.id]);

  function handleShare() {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  }

  function handlePrint() {
    window.print();
  }

  if (phase === "loading") {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--granite-950)",
        }}
      >
        <span
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "0.75rem",
            color: "var(--text-muted)",
            letterSpacing: "0.15em",
          }}
        >
          LOADING REPORT…
        </span>
      </div>
    );
  }

  if (phase === "error" || !inspection) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--granite-950)",
          gap: "1.5rem",
          padding: "1.5rem",
        }}
      >
        <div className="alert-error" style={{ maxWidth: "26rem", width: "100%" }}>
          {errorMsg || "Report not found."}
        </div>
        <Link href="/dashboard" className="btn-ghost" style={{ maxWidth: "12rem" }}>
          ← Dashboard
        </Link>
      </div>
    );
  }

  const evaluation = inspection.evaluation as ArgusEvaluation | null;
  const results = (inspection.data?.results ?? {}) as Record<string, unknown>;
  const notes = inspection.data?.notes ?? "";
  const completedAt = inspection.completed_at ?? inspection.updated_at;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--granite-950)",
      }}
    >
      {/* Header */}
      <header
        style={{
          borderBottom: "0.5px solid var(--border)",
          background: "var(--granite-900)",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <div
          className="container-normal"
          style={{
            padding: "0.875rem 1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div className="bar-bronze" />
            <div>
              <span className="label-bronze">ARGUS</span>
              <p
                style={{
                  color: "var(--text-primary)",
                  fontFamily: "'Barlow Condensed', sans-serif",
                  fontWeight: 600,
                  fontSize: "1rem",
                  lineHeight: 1,
                  marginTop: "0.15rem",
                }}
              >
                Inspection Report
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              onClick={handleShare}
              className="btn-ghost"
              style={{
                width: "auto",
                padding: "0.5rem 1rem",
                fontSize: "0.75rem",
              }}
            >
              {copied ? "✓ Copied" : "Share Link"}
            </button>
            <button
              onClick={handlePrint}
              className="btn-ghost"
              style={{
                width: "auto",
                padding: "0.5rem 1rem",
                fontSize: "0.75rem",
              }}
            >
              Print
            </button>
          </div>
        </div>
      </header>

      <main className="container-normal" style={{ padding: "2rem 1.5rem" }}>
        {/* Report header */}
        <div style={{ marginBottom: "2.5rem" }}>
          <span className="label-upper">Inspection Report</span>
          <h1 className="display-md" style={{ marginTop: "0.5rem" }}>
            {inspection.inspector_name ?? "Property Inspection"}
          </h1>
          <p
            style={{
              marginTop: "0.4rem",
              color: "var(--text-muted)",
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "0.7rem",
              letterSpacing: "0.08em",
            }}
          >
            {formatDate(completedAt)}
          </p>
        </div>

        {/* ARGUS analysis card */}
        {evaluation ? (
          <div
            className="surface"
            style={{ padding: "1.75rem", marginBottom: "2rem" }}
          >
            <div style={{ marginBottom: "1.25rem" }}>
              <div className="rule-bronze" style={{ marginBottom: "0.75rem" }} />
              <span className="label-bronze">ARGUS Analysis</span>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1.5rem",
                marginBottom: "1.5rem",
              }}
            >
              <ScoreGauge score={evaluation.score} />
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  gap: "0.75rem",
                }}
              >
                <RiskBadge risk={evaluation.riskLevel} />
                <p
                  style={{
                    color: "var(--text-muted)",
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: "0.65rem",
                    letterSpacing: "0.08em",
                  }}
                >
                  {evaluation.findings?.length ?? evaluation.flags?.length ?? 0} finding(s) identified
                </p>
              </div>
            </div>

            <div className="rule" style={{ marginBottom: "1.25rem" }} />

            {/* Summary */}
            <p
              style={{
                color: "var(--text-secondary)",
                fontFamily: "'Barlow', sans-serif",
                fontSize: "0.95rem",
                lineHeight: 1.65,
              }}
            >
              {evaluation.summary}
            </p>
          </div>
        ) : (
          <div
            className="surface"
            style={{ padding: "1.75rem", marginBottom: "2rem" }}
          >
            <p
              style={{
                color: "var(--text-muted)",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "0.75rem",
              }}
            >
              No ARGUS analysis available for this inspection.
            </p>
          </div>
        )}

        {/* Findings */}
        {evaluation &&
          ((evaluation.findings && evaluation.findings.length > 0) ||
            (evaluation.flags && evaluation.flags.length > 0)) && (
            <div style={{ marginBottom: "2rem" }}>
              <span className="label-upper">Findings</span>
              <div
                style={{
                  marginTop: "0.75rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.5rem",
                }}
              >
                {(evaluation.findings?.length
                  ? evaluation.findings
                  : evaluation.flags?.map((f) => ({
                      field: f.field,
                      severity: f.severity.toUpperCase() as "CRITICAL" | "MODERATE" | "MINOR",
                      note: f.reason,
                    })) ?? []
                ).map((finding, i) => (
                  <div
                    key={i}
                    className="surface-inset"
                    style={{
                      padding: "0.875rem 1rem",
                      display: "flex",
                      gap: "0.75rem",
                      alignItems: "flex-start",
                    }}
                  >
                    <div style={{ paddingTop: "0.1rem", flexShrink: 0 }}>
                      <SeverityIcon severity={finding.severity} />
                    </div>
                    <div>
                      <p
                        style={{
                          fontFamily: "'IBM Plex Mono', monospace",
                          fontSize: "0.65rem",
                          color: "var(--text-muted)",
                          letterSpacing: "0.1em",
                          textTransform: "uppercase",
                          marginBottom: "0.25rem",
                        }}
                      >
                        {finding.severity} — {finding.field}
                      </p>
                      <p
                        style={{
                          color: "var(--text-secondary)",
                          fontFamily: "'Barlow', sans-serif",
                          fontSize: "0.9rem",
                          lineHeight: 1.5,
                        }}
                      >
                        {finding.note}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        {/* Recommendations */}
        {evaluation && evaluation.recommendations.length > 0 && (
          <div style={{ marginBottom: "2rem" }}>
            <span className="label-upper">Recommendations</span>
            <div
              style={{
                marginTop: "0.75rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              {evaluation.recommendations.map((rec, i) => (
                <div
                  key={i}
                  className="surface-inset"
                  style={{ padding: "0.875rem 1rem", display: "flex", gap: "0.75rem" }}
                >
                  <span
                    style={{
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: "0.65rem",
                      color: "var(--bronze)",
                      flexShrink: 0,
                      paddingTop: "0.2rem",
                    }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p
                    style={{
                      color: "var(--text-secondary)",
                      fontFamily: "'Barlow', sans-serif",
                      fontSize: "0.9rem",
                      lineHeight: 1.5,
                    }}
                  >
                    {rec}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Field results */}
        {Object.keys(results).length > 0 && (
          <div style={{ marginBottom: "2rem" }}>
            <div className="rule" style={{ marginBottom: "1.5rem" }} />
            <span className="label-upper">Full Inspection Data</span>
            <div
              style={{
                marginTop: "0.75rem",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                gap: "0.5rem",
              }}
            >
              {Object.entries(results)
                .filter(([, v]) => v !== undefined && v !== null && v !== "")
                .map(([key, value]) => (
                  <div
                    key={key}
                    className="surface-inset"
                    style={{ padding: "0.75rem" }}
                  >
                    <p
                      style={{
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontSize: "0.6rem",
                        color: "var(--text-muted)",
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        marginBottom: "0.25rem",
                      }}
                    >
                      {formatFieldKey(key)}
                    </p>
                    <p
                      style={{
                        color: "var(--text-primary)",
                        fontFamily: "'Barlow', sans-serif",
                        fontSize: "0.9rem",
                      }}
                    >
                      {formatValue(value)}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Notes */}
        {notes && (
          <div style={{ marginBottom: "2rem" }}>
            <div className="rule" style={{ marginBottom: "1.5rem" }} />
            <span className="label-upper">Inspector Notes</span>
            <div
              className="surface-inset"
              style={{ marginTop: "0.75rem", padding: "1rem" }}
            >
              <p
                style={{
                  color: "var(--text-secondary)",
                  fontFamily: "'Barlow', sans-serif",
                  fontSize: "0.9rem",
                  lineHeight: 1.65,
                  whiteSpace: "pre-wrap",
                }}
              >
                {notes}
              </p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="rule" style={{ marginBottom: "1.5rem" }} />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "0.6rem",
              color: "var(--text-muted)",
              letterSpacing: "0.1em",
            }}
          >
            Report ID: {params.id.slice(0, 8).toUpperCase()} · Generated by ARGUS Inspection Platform
          </span>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              onClick={handleShare}
              className="btn-primary"
              style={{ width: "auto", padding: "0.6rem 1.25rem", fontSize: "0.8rem" }}
            >
              {copied ? "✓ Link Copied" : "Copy Share Link"}
            </button>
            <Link
              href="/dashboard"
              className="btn-ghost"
              style={{ width: "auto", padding: "0.6rem 1.25rem", fontSize: "0.8rem" }}
            >
              Dashboard
            </Link>
          </div>
        </div>

        <div style={{ height: "4rem" }} />
      </main>

      <style>{`
        @media print {
          header { display: none !important; }
          .btn-primary, .btn-ghost { display: none !important; }
          body { background: white !important; color: black !important; }
        }
      `}</style>
    </div>
  );
}
