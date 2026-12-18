import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import { readBacklog } from "../lib/store.js";

export default defineTool({
  description: prompt`
    Read the curated xuanhuan feature backlog.
    Call this before appending a suggestion so you do not duplicate an item.
  `,
  effect: "read",
  async execute(_input, ctx) {
    const markdown = await readBacklog(ctx.host);
    return { path: "data/backlog.md", markdown };
  },
});
