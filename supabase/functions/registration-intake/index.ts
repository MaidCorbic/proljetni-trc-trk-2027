// Secure registration intake scaffold.
// IMPORTANT: This endpoint is intentionally fail-closed. It does not read request
// bodies, collect personal information, write to the database, or initiate payment.
// Do not remove the feature flag until the responsible organizer has approved the
// privacy notice, eligibility rules, CAPTCHA provider, retention schedule, and
// server-side rate-limit implementation.

const ALLOWED_ORIGIN = "https://maidcorbic.github.io";
const REGISTRATION_ENABLED = false;

const headers = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Vary": "Origin",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), { status, headers });
}

Deno.serve((request: Request) => {
  const origin = request.headers.get("Origin");

  if (origin && origin !== ALLOWED_ORIGIN) {
    return json(403, { ok: false, code: "ORIGIN_NOT_ALLOWED" });
  }

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }

  if (request.method === "GET") {
    return json(200, {
      ok: true,
      service: "registration-intake",
      registrationOpen: REGISTRATION_ENABLED,
      mode: "closed-preview",
    });
  }

  if (request.method !== "POST") {
    return json(405, { ok: false, code: "METHOD_NOT_ALLOWED" });
  }

  // Fail closed before parsing or storing any submitted content.
  if (!REGISTRATION_ENABLED) {
    return json(503, {
      ok: false,
      code: "REGISTRATION_CLOSED",
      message: "Javna registracija još nije otvorena.",
    });
  }

  // Production implementation must be added only after approval:
  // 1. Verify CAPTCHA server-side (never trust a browser-only result).
  // 2. Enforce a server-side rate limit before processing a submission.
  // 3. Validate and normalize the complete payload against an allowlist.
  // 4. Insert through a narrowly scoped server-side path with RLS retained.
  // 5. Never accept payment success from the browser; verify provider callbacks.
  return json(503, { ok: false, code: "INTAKE_NOT_IMPLEMENTED" });
});
