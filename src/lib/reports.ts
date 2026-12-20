import { randomBytes } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { cache } from "react";
import type { WorkloadLine } from "./engine";
import { workloadSchema } from "./workload";

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return neon(url);
}

/** Saves a workload and returns the id for its link. Ids are random, so they can't be guessed. */
export async function saveReport(lines: WorkloadLine[]): Promise<string> {
  const id = randomBytes(9).toString("base64url");
  await database()`insert into reports (id, lines) values (${id}, ${JSON.stringify(lines)})`;
  return id;
}

/** Returns null when there is no such report. Asks the database once per page view. */
export const findReport = cache(async (id: string): Promise<WorkloadLine[] | null> => {
  if (!/^[\w-]{12}$/.test(id) || !process.env.DATABASE_URL) return null;
  const [row] = await database()`select lines from reports where id = ${id}`;
  return workloadSchema.safeParse(row?.lines).data ?? null;
});
