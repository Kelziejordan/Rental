"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { getTemplateById } from "@/lib/templates";
import { useUAP } from "@/hooks/useUAP";
import type { Inspection, TemplateDefinition, TemplateField } from "@/types/database";

type Phase = "loading" | "running" | "notes" | "analyzing" | "error";

// ─── Field renderers ─────────────────────────────────────────────────────────

function BooleanField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: unknown;
  onChange: (v: boolean) => void;
}) {
  return (
    <div>
      <label className="field-label">{label}</label>
      <div style={{ display: "flex", gap: "0.75rem" }}>
        {([true, false] as const).map((opt) => (
          <button
            key={String(opt)}
            type="button"
            onClick={() => onChange(opt)}
            style={{
              flex: 1,
              padding: "0.85rem",
              fontFamily: "'Barlow Condensed', sans-serif",
              fontWeight: 600,
              fontSize: "0.9rem",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              cursor: "pointer",
              border: "1px solid",
              background: "transparent",
              transition: "all 0.15s",
              borderColor:
                value === opt ? (opt ? "var(--success)" : "var(--danger)") : "var(--border)",
              color:
                value === opt
                  ? opt
                    ? "var(--success)"
                    : "#C48888"
                  : "var(--text-secondary)",
            }}
          >
            {opt ? "Yes" : "No"}
          </button>
        ))}
      </div>
    </div>
  );
}

function SelectField({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: unknown;
  onChange: (v: string) => void;
}) {
  const colorMap: Record<string, string> = {
    Good: "var(--success)",
    Excellent: "var(--success)",
    Fair: "var(--warning)",
    Poor: "var(--danger)",
    "N/A": "var(--text-muted)",
  };

  return (
    <div>
      <label className="field-label">{label}</label>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${Math.min(options.length, 4)}, 1fr)`,
          gap: "0.5rem",
        }}
      >
        {options.map((opt) => {
          const accent = colorMap[opt] ?? "var(--bronze)";
          const selected = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              style={{
                padding: "0.75rem 0.5rem",
                fontFamily: "'Barlow Condensed', sans-serif",
                fontWeight: 600,
                fontSize: "0.85rem",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                cursor: "pointer",
                border: "1px solid",
                background: selected ? `${accent}18` : "transparent",
                transition: "all 0.15s",
                borderColor: selected ? accent : "var(--border)",
                color: selected ? accent : "var(--text-secondary)",
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: unknown;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="field-label">{label}</label>
      <textarea
        className="field-input"
        value={typeof value === "string" ? value : ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? "Type here…"}
        rows={3}
        style={{ resize: "vertical", lineHeight: 1.5 }}
      />
    </div>
  );
}

function PhotoField({
  label,
  fieldKey,
  previews,
  onAdd,
}: {
  label: string;
  fieldKey: string;
  previews: string[];
  onAdd: (fieldKey: string, file: File, preview: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    files.forEach((file) => {
      const url = URL.createObjectURL(file);
      onAdd(fieldKey, file, url);
    });
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div>
      <label className="field-label">{label}</label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
        {previews.map((src, i) => (
          <div
            key={i}
            style={{
              width: "5rem",
              height: "5rem",
              border: "0.5px solid var(--border)",
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`Photo ${i + 1}`}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          style={{
            width: "5rem",
            height: "5rem",
            border: "1px dashed var(--border)",
            background: "transparent",
            cursor: "pointer",
            color: "var(--bronze)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.25rem",
            flexShrink: 0,
            transition: "border-color 0.15s",
          }}
        >
          <span style={{ fontSize: "1.5rem", lineHeight: 1 }}>📷</span>
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "0.55rem",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "var(--bronze)",
            }}
          >
            Add
          </span>
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        onChange={handleChange}
        style={{ display: "none" }}
      />
    </div>
  );
}

function FieldRenderer({
  field,
  value,
  previews,
  onChange,
  onPhoto,
}: {
  field: TemplateField;
  value: unknown;
  previews: string[];
  onChange: (key: string, value: unknown) => void;
  onPhoto: (fieldKey: string, file: File, preview: string) => void;
}) {
  switch (field.type) {
    case "boolean":
      return (
        <BooleanField
          label={field.label}
          value={value}
          onChange={(v) => onChange(field.key, v)}
        />
      );
    case "select":
      return (
        <SelectField
          label={field.label}
          options={field.options ?? []}
          value={value}
          onChange={(v) => onChange(field.key, v)}
        />
      );
    case "photo":
      return (
        <PhotoField
          label={field.label}
          fieldKey={field.key}
          previews={previews}
          onAdd={onPhoto}
        />
      );
    case "text":
    case "signature":
      return (
        <TextField
          label={field.label}
          value={value}
          onChange={(v) => onChange(field.key, v)}
          placeholder={field.type === "signature" ? "Full name" : undefined}
        />
      );
    case "number":
      return (
        <div>
          <label className="field-label">{field.label}</label>
          <input
            type="number"
            className="field-input"
            value={typeof value === "number" ? value : ""}
            onChange={(e) => onChange(field.key, e.target.valueAsNumber)}
          />
        </div>
      );
    default:
      return null;
  }
}

// ─── Progress bar ─────────────────────────────────────────────────────────────

function ProgressBar({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  return (
    <div
      style={{
        width: "100%",
        height: "2px",
        background: "var(--granite-700)",
        position: "relative",
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${pct}%`,
          background: "var(--bronze)",
          transition: "width 0.3s ease",
        }}
      />
    </div>
  );
}

// ─── Main runner ──────────────────────────────────────────────────────────────

export default function InspectionRunner() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { state: uapState, evaluate, cancel } = useUAP();

  const [phase, setPhase] = useState<Phase>("loading");
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [template, setTemplate] = useState<TemplateDefinition | null>(null);
  const [sectionIdx, setSectionIdx] = useState(0);
  const [fieldValues, setFieldValues] = useState<Record<string, unknown>>({});
  const [photoMap, setPhotoMap] = useState<Record<string, string[]>>({});
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [saved, setSaved] = useState(false);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Load inspection ──────────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      const localInsp = localStorage.getItem(`inspection_${params.id}`);
      const localTmpl = localStorage.getItem(`template_${params.id}`);

      if (localInsp) {
        const insp: Inspection = JSON.parse(localInsp);
        setInspection(insp);
        setFieldValues((insp.data.results as Record<string, unknown>) ?? {});
        setNotes(insp.data.notes ?? "");

        if (localTmpl) {
          const tmpl = JSON.parse(localTmpl);
          setTemplate(tmpl.json_data);
        } else {
          const builtin = getTemplateById(insp.template_id);
          if (builtin) setTemplate(builtin.json_data);
        }
        setPhase("running");
        return;
      }

      // Fall back to Supabase
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from("inspections")
          .select("*")
          .eq("id", params.id)
          .single();

        if (data) {
          setInspection(data as Inspection);
          setFieldValues((data.data?.results as Record<string, unknown>) ?? {});
          setNotes(data.data?.notes ?? "");
          const builtin = getTemplateById(data.template_id);
          if (builtin) setTemplate(builtin.json_data);
          setPhase("running");
        } else {
          setErrorMsg("Inspection not found.");
          setPhase("error");
        }
      } catch {
        setErrorMsg("Failed to load inspection.");
        setPhase("error");
      }
    }

    load();
  }, [params.id]);

  // ── Auto-save ────────────────────────────────────────────────────────────
  const persistLocal = useCallback(
    (values: Record<string, unknown>, currentNotes: string) => {
      if (!inspection) return;
      const updated: Inspection = {
        ...inspection,
        data: {
          ...inspection.data,
          results: values,
          notes: currentNotes,
        },
        updated_at: new Date().toISOString(),
      };
      localStorage.setItem(`inspection_${params.id}`, JSON.stringify(updated));
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    },
    [inspection, params.id]
  );

  function handleFieldChange(key: string, value: unknown) {
    setFieldValues((prev) => {
      const next = { ...prev, [key]: value };
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => persistLocal(next, notes), 800);
      return next;
    });
  }

  function handleNotesChange(value: string) {
    setNotes(value);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => persistLocal(fieldValues, value), 800);
  }

  function handlePhoto(fieldKey: string, _file: File, preview: string) {
    setPhotoMap((prev) => ({
      ...prev,
      [fieldKey]: [...(prev[fieldKey] ?? []), preview],
    }));
  }

  // ── UAP evaluation result handler ────────────────────────────────────────
  useEffect(() => {
    if (uapState.status !== "success") return;

    async function finalize() {
      const evaluation = uapState.status === "success" ? uapState.data : null;
      if (!evaluation || !inspection) return;

      const now = new Date().toISOString();
      const inspectorName =
        (fieldValues["final_inspector_name"] as string | undefined) ??
        (fieldValues["sum_inspector"] as string | undefined) ??
        (fieldValues["ho_inspector"] as string | undefined) ??
        null;

      const completed: Inspection = {
        ...inspection,
        status: "completed",
        evaluation,
        inspector_name: inspectorName,
        completed_at: now,
        updated_at: now,
        data: {
          ...inspection.data,
          results: fieldValues,
          notes,
        },
      };

      localStorage.setItem(`inspection_${params.id}`, JSON.stringify(completed));

      try {
        const supabase = createClient();
        await supabase
          .from("inspections")
          .upsert(completed, { onConflict: "id" });
      } catch {
        // offline — stays in localStorage
      }

      router.push(`/results/${params.id}`);
    }

    finalize();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uapState.status]);

  async function handleSubmit() {
    if (!inspection || !template) return;
    setPhase("analyzing");

    await evaluate({
      task: "inspection.evaluate",
      payload: {
        templateId: inspection.template_id,
        results: fieldValues,
        inspectorName:
          (fieldValues["final_inspector_name"] as string | undefined) ??
          (fieldValues["sum_inspector"] as string | undefined) ??
          "Unknown",
        notes,
        photos: Object.keys(photoMap).map((fieldKey) => ({
          fieldKey,
          url: photoMap[fieldKey][0] ?? "",
        })),
      },
    });
  }

  // ── Derived state ─────────────────────────────────────────────────────────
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
          LOADING INSPECTION…
        </span>
      </div>
    );
  }

  if (phase === "error") {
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
          {errorMsg}
        </div>
        <Link
          href="/dashboard"
          className="btn-ghost"
          style={{ maxWidth: "12rem" }}
        >
          ← Dashboard
        </Link>
      </div>
    );
  }

  if (phase === "analyzing" || uapState.status === "loading") {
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
          textAlign: "center",
        }}
      >
        <div className="bar-bronze" style={{ height: "4rem" }} />
        <span className="label-bronze">ARGUS Analysis</span>
        <h2 className="display-md">Processing Inspection…</h2>
        <p
          style={{
            color: "var(--text-muted)",
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "0.75rem",
            letterSpacing: "0.1em",
          }}
        >
          AI evaluation in progress. This takes about 10 seconds.
        </p>
        {uapState.status === "error" && (
          <div style={{ maxWidth: "26rem", width: "100%" }}>
            <div className="alert-error" style={{ marginBottom: "1rem" }}>
              {uapState.error.message}
            </div>
            <button
              className="btn-ghost"
              onClick={() => {
                cancel();
                setPhase("running");
              }}
            >
              Back to Inspection
            </button>
          </div>
        )}
      </div>
    );
  }

  if (!template) return null;

  const sections = template.sections;
  const currentSection = sections[sectionIdx];
  const isLastSection = sectionIdx === sections.length - 1;
  const totalPhotos = Object.values(photoMap).reduce(
    (acc, arr) => acc + arr.length,
    0
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--granite-950)" }}>
      {/* Sticky top bar */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          background: "var(--granite-900)",
          borderBottom: "0.5px solid var(--border)",
        }}
      >
        <div
          className="container-normal"
          style={{
            padding: "0.75rem 1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <Link
              href="/dashboard"
              style={{
                color: "var(--text-muted)",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "0.7rem",
                textDecoration: "none",
              }}
            >
              ✕ Exit
            </Link>
            <div
              style={{
                width: "0.5px",
                height: "1rem",
                background: "var(--border)",
              }}
            />
            <span
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "0.65rem",
                color: "var(--text-muted)",
                letterSpacing: "0.1em",
              }}
            >
              {sectionIdx + 1} / {sections.length}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            {totalPhotos > 0 && (
              <span
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "0.65rem",
                  color: "var(--bronze)",
                  letterSpacing: "0.1em",
                }}
              >
                📷 {totalPhotos}
              </span>
            )}
            {saved && (
              <span
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "0.6rem",
                  color: "var(--success)",
                  letterSpacing: "0.1em",
                }}
              >
                SAVED
              </span>
            )}
          </div>
        </div>
        <ProgressBar current={sectionIdx} total={sections.length} />
      </div>

      <main className="container-normal" style={{ padding: "1.5rem" }}>
        {/* Section header */}
        <div style={{ marginBottom: "2rem" }}>
          <span className="label-bronze">{currentSection.title}</span>
          <h2 className="display-md" style={{ marginTop: "0.25rem" }}>
            Section {sectionIdx + 1}
          </h2>
        </div>

        {/* Fields */}
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          {currentSection.fields.map((field) => (
            <div key={field.key}>
              <FieldRenderer
                field={field}
                value={fieldValues[field.key]}
                previews={photoMap[field.key] ?? []}
                onChange={handleFieldChange}
                onPhoto={handlePhoto}
              />
              {field.required &&
                fieldValues[field.key] === undefined && (
                  <p
                    style={{
                      marginTop: "0.4rem",
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: "0.6rem",
                      color: "var(--text-muted)",
                      letterSpacing: "0.08em",
                    }}
                  >
                    Required
                  </p>
                )}
            </div>
          ))}
        </div>

        {/* Notes (last section only) */}
        {isLastSection && (
          <div style={{ marginTop: "2.5rem" }}>
            <div className="rule" style={{ marginBottom: "2rem" }} />
            <TextField
              label="Overall Notes / Additional Observations"
              value={notes}
              onChange={handleNotesChange}
              placeholder="Any additional notes for the full inspection…"
            />
          </div>
        )}

        {/* Navigation */}
        <div
          style={{
            marginTop: "3rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
          }}
        >
          {isLastSection ? (
            <button
              className="btn-primary"
              onClick={handleSubmit}
              style={{ fontSize: "1rem", letterSpacing: "0.15em" }}
            >
              Analyze with ARGUS →
            </button>
          ) : (
            <button
              className="btn-primary"
              onClick={() => setSectionIdx((i) => i + 1)}
            >
              Next Section →
            </button>
          )}

          {sectionIdx > 0 && (
            <button
              className="btn-ghost"
              onClick={() => setSectionIdx((i) => i - 1)}
            >
              ← Back
            </button>
          )}
        </div>

        {/* Section list (quick nav) */}
        <div style={{ marginTop: "3rem" }}>
          <div className="rule" style={{ marginBottom: "1rem" }} />
          <span className="label-upper">Jump to Section</span>
          <div
            style={{
              marginTop: "0.75rem",
              display: "flex",
              flexWrap: "wrap",
              gap: "0.5rem",
            }}
          >
            {sections.map((section, i) => (
              <button
                key={section.id}
                type="button"
                onClick={() => setSectionIdx(i)}
                style={{
                  padding: "0.4rem 0.75rem",
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "0.6rem",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  border: "0.5px solid",
                  background: i === sectionIdx ? "rgba(184,149,106,0.12)" : "transparent",
                  borderColor: i === sectionIdx ? "var(--bronze)" : "var(--border)",
                  color: i === sectionIdx ? "var(--bronze)" : "var(--text-muted)",
                  transition: "all 0.15s",
                }}
              >
                {i + 1}. {section.title}
              </button>
            ))}
          </div>
        </div>

        <div style={{ height: "4rem" }} />
      </main>
    </div>
  );
}
