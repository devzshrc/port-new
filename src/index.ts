import index from "./index.html";
import { githubActivity } from "./github-activity.js";

const server = Bun.serve({
  routes: {
    "/api/github-activity": githubActivity,
    "/*": index,
  },
});

console.log(`Blank app running at ${server.url}`);
