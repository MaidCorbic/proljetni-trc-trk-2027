import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

function constantTimeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") return json(405, { ok: false, code: "METHOD_NOT_ALLOWED" });
  const secret = Deno.env.get("GPS_RETENTION_CRON_SECRET");
  const supplied = (request.headers.get("Authorization") || "").replace(/^Bearer\\s+/i, "");
  if (!secret || !supplied || !constantTimeEqual(secret, supplied)) return json(401, { ok: false, code: "UNAUTHORIZED" });

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json(503, { ok: false, code: "SERVER_NOT_CONFIGURED" });

  // Event ends 25 April 2027; retain all GPS evidence for 30 full days after that.
  // Scheduled workflow starts on 26 May 2027 (UTC), so no early deletion is possible.
  const cutoff = "2027-05-25T00:00:00.000Z";
  if (Date.now() < Date.parse("2027-05-26T00:00:00.000Z")) {
    return json(200, { ok: true, deleted: 0, skipped: "RETENTION_WINDOW_NOT_REACHED" });
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: rows, error: listError } = await admin
    .from("gps_evidence")
    .select("id,storage_path")
    .lt("created_at", cutoff)
    .order("created_at", { ascending: true })
    .limit(100);

  if (listError) return json(503, { ok: false, code: "EVIDENCE_LIST_FAILED" });

  let deleted = 0;
  let failed = 0;
  for (const row of rows || []) {
    const { error: storageError } = await admin.storage.from("gps-evidence").remove([row.storage_path]);
    if (storageError) { failed++; continue; }

    const { error: metadataError } = await admin.from("gps_evidence").delete().eq("id", row.id);
    if (metadataError) { failed++; continue; }
    deleted++;
  }

  return json(failed ? 207 : 200, { ok: failed === 0, examined: rows?.length || 0, deleted, failed, moreMayRemain: (rows?.length || 0) === 100 });
});