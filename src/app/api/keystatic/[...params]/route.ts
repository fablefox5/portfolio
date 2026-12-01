import { makeRouteHandler } from "@keystatic/next/route-handler";
import config, { usesGitHub } from "../../../../../keystatic.config";

type Handler = (request: Request) => Promise<Response>;
let handler: Handler | undefined;

/**
 * The editor's API. Created on first request rather than at import, so the site
 * still builds and deploys before the GitHub App's environment variables exist.
 */
async function handle(request: Request): Promise<Response> {
  // Local mode writes to this machine's disk; it's only for `npm run dev`.
  if (!usesGitHub && process.env.NODE_ENV !== "development") {
    return new Response("Not found", { status: 404 });
  }
  try {
    handler ??= makeRouteHandler({ config }).GET;
  } catch (error) {
    return new Response(error instanceof Error ? error.message : "Editor is not set up", { status: 503 });
  }
  return handler(request);
}

export const GET = handle;
export const POST = handle;
