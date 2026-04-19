import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Inspection } from "@/types/database";

function StatusBadge({ status }: { status: string }) {
  const cls =
    status === "completed"
      ? "badge-complete"
      : status === "in_progress"
      ? "badge-progress"
      : "badge-draft";
  return (
    <span className={`badge ${cls}`}>{status.replace("_", " ")}</span>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function InspectionCard({ inspection }: { inspection: Inspection }) {
  const href =
    inspection.status === "completed"
      ? `/results/${inspection.id}`
      : `/inspect/${inspection.id}`;

  const label =
    inspection.inspector_name ??
    inspection.data?.metadata?.traceId?.slice(0, 8) ??
    "Inspection";

  return (
    <Link href={href} style={{ textDecoration: "none", display: "block" }}>
      <div
        className="surface"
        style={{
          padding: "1rem 1.25rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          transition: "border-color 0.15s",
          cursor: "pointer",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <p
            style={{
              color: "var(--text-primary)",
              fontFamily: "'Barlow Condensed', sans-serif",
              fontWeight: 600,
              fontSize: "1.05rem",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {label}
          </p>
          <p
            style={{
              color: "var(--text-muted)",
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "0.65rem",
              marginTop: "0.25rem",
              letterSpacing: "0.05em",
            }}
          >
            {formatDate(inspection.created_at)}
          </p>
        </div>
        <StatusBadge status={inspection.status} />
      </div>
    </Link>
  );
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: inspections } = await supabase
    .from("inspections")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);

  const displayName =
    (user.user_metadata?.display_name as string | undefined) ?? user.email ?? "Inspector";

  const counts = {
    total: inspections?.length ?? 0,
    completed: inspections?.filter((i) => i.status === "completed").length ?? 0,
    inProgress: inspections?.filter((i) => i.status === "in_progress").length ?? 0,
  };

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
                Inspection Platform
              </p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span
              style={{
                color: "var(--text-muted)",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "0.65rem",
                letterSpacing: "0.08em",
                display: "none",
              }}
              className="sm:block"
            >
              {user.email}
            </span>
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                className="btn-ghost"
                style={{ width: "auto", padding: "0.5rem 1rem", fontSize: "0.75rem" }}
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="container-normal" style={{ padding: "2rem 1.5rem" }}>
        {/* Welcome */}
        <div style={{ marginBottom: "2rem" }}>
          <span className="label-upper">Welcome back</span>
          <h1 className="display-md" style={{ marginTop: "0.25rem" }}>
            {displayName}
          </h1>
        </div>

        {/* Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "0.75rem",
            marginBottom: "2rem",
          }}
        >
          {[
            { label: "Total", value: counts.total },
            { label: "Completed", value: counts.completed },
            { label: "In Progress", value: counts.inProgress },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="surface-inset"
              style={{ padding: "1rem", textAlign: "center" }}
            >
              <p
                style={{
                  fontFamily: "'Barlow Condensed', sans-serif",
                  fontWeight: 700,
                  fontSize: "2rem",
                  color: "var(--bronze)",
                  lineHeight: 1,
                }}
              >
                {value}
              </p>
              <p
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "0.6rem",
                  color: "var(--text-muted)",
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  marginTop: "0.35rem",
                }}
              >
                {label}
              </p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <Link
          href="/inspect"
          className="btn-primary"
          style={{ maxWidth: "22rem", display: "flex", marginBottom: "2rem" }}
        >
          + Start New Inspection
        </Link>

        <div className="rule" style={{ marginBottom: "1.5rem" }} />

        {/* Inspection list */}
        <span className="label-upper">Recent Inspections</span>

        {!inspections || inspections.length === 0 ? (
          <div
            style={{
              marginTop: "2rem",
              padding: "3rem",
              textAlign: "center",
              border: "0.5px dashed var(--border)",
            }}
          >
            <p
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "0.8rem",
                color: "var(--text-muted)",
              }}
            >
              No inspections yet.
              <br />
              Start one above.
            </p>
          </div>
        ) : (
          <div
            style={{
              marginTop: "1rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.5rem",
            }}
          >
            {(inspections as Inspection[]).map((insp) => (
              <InspectionCard key={insp.id} inspection={insp} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
