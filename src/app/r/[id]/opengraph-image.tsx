import { ImageResponse } from "next/og";
import { buildReport } from "@/lib/engine";
import { dollars, wholeDollars } from "@/lib/format";
import { findReport } from "@/lib/reports";
import { SITE_NAME } from "@/lib/site";

export const alt = "What this AI workload costs now, and what it could cost";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The light theme from globals.css. Image rendering can't read CSS variables.
const COLORS = { page: "#f2f4f3", ink: "#171b1a", muted: "#59615e", accent: "#0b6b50", paper: "#fffefa" };

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const lines = await findReport((await params).id);
  if (!lines) return new Response("Not found", { status: 404 });
  const { currentMonthly, optimisedMonthly, annualSavings, verdict } = buildReport(lines);
  const efficient = verdict === "already-efficient";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: COLORS.page,
          color: COLORS.ink,
        }}
      >
        <div style={{ fontSize: 32, color: COLORS.muted }}>{SITE_NAME}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 44 }}>{efficient ? "This AI bill is" : "This AI bill could drop by"}</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 24, marginTop: 8 }}>
            <div
              style={{
                fontSize: efficient ? 112 : 168,
                lineHeight: 1.1,
                color: COLORS.accent,
                letterSpacing: -4,
              }}
            >
              {efficient ? "already well priced" : wholeDollars(annualSavings)}
            </div>
            {!efficient && <div style={{ fontSize: 44 }}>a year</div>}
          </div>
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          <Amount label="Now, a month" value={dollars(currentMonthly)} />
          <Amount label="After the changes" value={dollars(optimisedMonthly)} />
        </div>
      </div>
    ),
    size,
  );
}

function Amount({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        padding: "24px 32px",
        background: COLORS.paper,
      }}
    >
      <div style={{ fontSize: 28, color: COLORS.muted }}>{label}</div>
      <div style={{ fontSize: 56 }}>{value}</div>
    </div>
  );
}
