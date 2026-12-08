import type { APIRoute } from "astro";

export const prerender = false;

export const POST: APIRoute = ({ request }) => {
  if (
    request.headers.get("content-type")?.includes("application/json") !== true
  ) {
    return Response.json(
      { error: "Expected application/json body" },
      { status: 400 }
    );
  }

  // Scaffold stub: Zod, Turnstile, KV quotas, and buildPlan land in a later pass.
  return Response.json({ error: "Not implemented" }, { status: 501 });
};
