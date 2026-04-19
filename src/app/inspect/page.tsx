"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { TEMPLATES } from "@/lib/templates";
import type { Template } from "@/types/database";

const CATEGORY_ICONS: Record<string, string> = {
  Residential: "🏠",
  Commercial: "🏢",
};

function TemplateCard({
  template,
  onSelect,
  loading,
}: {
  template: Template;
  onSelect: (t: Template) => void;
  loading: boolean;
}) {
  const sectionCount = template.json_data.sections.length;
  const fieldCount = template.json_data.sections.reduce(
    (acc, s) => acc + s.fields.length,
    0
  );

  return (
    <button
      onClick={() => onSelect(template)}
      disabled={loading}
      style={{
        all: "unset",
        cursor: loading ? "not-allowed" : "pointer",
        display: "block",
        width: "100%",
      }}
    >
      <div
        className="surface"
        style={{
          padding: "1.5rem",
          transition: "border-color 0.15s",
          opacity: loading ? 0.5 : 1,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "0.75rem",
          }}
        >
          <div>
            <span
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "0.65rem",
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                color: "var(--text-muted)",
              }}
            >
              {CATEGORY_ICONS[template.category] ?? "📋"} {template.category}
            </span>
            <h3
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontWeight: 600,
                fontSize: "1.25rem",
                color: "var(--text-primary)",
                marginTop: "0.25rem",
              }}
            >
              {template.name}
            </h3>
          </div>
          <span
            style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              fontWeight: 600,
              fontSize: "0.8rem",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "var(--bronze)",
              border: "1px solid var(--bronze-dim)",
              padding: "0.3rem 0.75rem",
              whiteSpace: "nowrap",
            }}
          >
            Select →
          </span>
        </div>

        <div className="rule" style={{ marginBottom: "0.75rem" }} />

        <div style={{ display: "flex", gap: "1.5rem" }}>
          <div>
            <span className="label-upper">Sections</span>
            <p
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontWeight: 600,
                fontSize: "1.1rem",
                color: "var(--text-secondary)",
                marginTop: "0.2rem",
              }}
            >
              {sectionCount}
            </p>
          </div>
          <div>
            <span className="label-upper">Fields</span>
            <p
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontWeight: 600,
                fontSize: "1.1rem",
                color: "var(--text-secondary)",
                marginTop: "0.2rem",
              }}
            >
              {fieldCount}
            </p>
          </div>
        </div>
      </div>
    </button>
  );
}

export default function InspectPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSelect(template: Template) {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const inspectionId = crypto.randomUUID();
      const now = new Date().toISOString();

      const inspection = {
        id: inspectionId,
        template_id: template.id,
        user_id: user?.id ?? "offline",
        data: {
          results: {},
          notes: "",
          metadata: {
            device: navigator.userAgent.slice(0, 80),
            appVersion: "1.0.0",
            offlineCreated: !navigator.onLine,
            traceId: crypto.randomUUID(),
          },
        },
        status: "in_progress" as const,
        report_hash: null,
        inspector_name: null,
        signature: null,
        pdf_url: null,
        evaluation: null,
        completed_at: null,
        created_at: now,
        updated_at: now,
      };

      // Persist locally first so runner works even offline
      localStorage.setItem(`inspection_${inspectionId}`, JSON.stringify(inspection));
      localStorage.setItem(`template_${inspectionId}`, JSON.stringify(template));

      // Try to save to Supabase
      if (user) {
        supabase
          .from("inspections")
          .insert(inspection)
          .then(({ error: dbErr }) => {
            if (dbErr) {
              console.warn("[inspect] DB insert failed, continuing offline:", dbErr.message);
            }
          });
      }

      router.push(`/inspect/${inspectionId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--granite-950)" }}>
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
            gap: "1rem",
          }}
        >
          <Link
            href="/dashboard"
            style={{
              color: "var(--text-muted)",
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "0.75rem",
              textDecoration: "none",
              letterSpacing: "0.08em",
            }}
          >
            ← Dashboard
          </Link>
          <div className="bar-bronze" style={{ height: "1rem" }} />
          <span className="label-bronze">New Inspection</span>
        </div>
      </header>

      <main className="container-normal" style={{ padding: "2rem 1.5rem" }}>
        <div style={{ marginBottom: "2rem" }}>
          <h1 className="display-md">Choose a Template</h1>
          <p
            style={{
              marginTop: "0.5rem",
              color: "var(--text-secondary)",
              fontFamily: "'Barlow', sans-serif",
              fontSize: "0.9rem",
            }}
          >
            Select the inspection type to begin. You can add notes and photos in each section.
          </p>
        </div>

        {error && (
          <div className="alert-error" style={{ marginBottom: "1.5rem" }}>
            {error}
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {TEMPLATES.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onSelect={handleSelect}
              loading={loading}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
