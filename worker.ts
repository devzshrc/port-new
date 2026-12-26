import { DurableObject } from "cloudflare:workers";
import { githubActivity } from "./src/github-activity.js";

// Preserve the existing production Durable Object namespace across deployments.
export class Community extends DurableObject {}

type WorkerEnv = {
  ASSETS: { fetch(request: Request): Promise<Response> };
};

export default {
  fetch(request: Request, env: WorkerEnv) {
    const url = new URL(request.url);
    if (url.hostname === "www.devzshrc.in") {
      return Response.redirect(`https://devzshrc.in${url.pathname}${url.search}`, 301);
    }
    if (url.pathname === "/api/github-activity" && request.method === "GET") return githubActivity();
    return env.ASSETS.fetch(request);
  },
};
