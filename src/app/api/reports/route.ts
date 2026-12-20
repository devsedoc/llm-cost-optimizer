import { z } from "zod";
import { visitorMay } from "@/lib/limits";
import { saveReport } from "@/lib/reports";
import { workloadSchema } from "@/lib/workload";

const bodySchema = z.object({ lines: workloadSchema });

export async function POST(request: Request) {
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "bad-request" }, { status: 400 });
  if (!process.env.DATABASE_URL) return Response.json({ error: "unavailable" }, { status: 503 });

  try {
    if (!(await visitorMay("report", request))) {
      return Response.json({ error: "too-many" }, { status: 429 });
    }
    return Response.json({ id: await saveReport(body.data.lines) }, { status: 201 });
  } catch (error) {
    console.error("Save report:", error instanceof Error ? error.message : error);
    return Response.json({ error: "unavailable" }, { status: 502 });
  }
}
