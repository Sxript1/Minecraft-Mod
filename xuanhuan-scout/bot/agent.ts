import { defineAgent } from "@grok/agent-sdk";

export default defineAgent({
  name: "Xuanhuan Scout",
  description:
    "Research and game-design agent for a Minecraft xuanhuan mod. Scans public sources, compares findings to the feature list, and keeps a curated backlog.",
  model: {
    id: "grok-4.7",
    params: [{ id: "reasoning_effort", value: "high" }],
  },
});
