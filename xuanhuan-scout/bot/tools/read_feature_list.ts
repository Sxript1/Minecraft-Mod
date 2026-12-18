import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import { readFeatureList } from "../lib/store.js";

export default defineTool({
  description: prompt`
    Read the current xuan mod feature list.
    Call this before comparing research findings or suggesting a feature.
    Built and planned items are listed separately. Do not invent built features.
  `,
  effect: "read",
  async execute(_input, ctx) {
    const markdown = await readFeatureList(ctx.host);
    return { path: "data/feature-list.md", markdown };
  },
});
