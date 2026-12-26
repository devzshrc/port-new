import index from "./index.html";
import { githubActivity } from "./github-activity.js";

const server = Bun.serve({
  routes: {
    "/fonts/inter.woff2": () => new Response(Bun.file("public/fonts/inter.woff2")),
    "/api/github-activity": githubActivity,
    "/*": index,
  },
});

console.log(`Blank app running at ${server.url}`);
