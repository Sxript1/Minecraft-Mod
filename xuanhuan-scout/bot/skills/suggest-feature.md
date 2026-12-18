---
description: Use when proposing a new Minecraft feature from xuanhuan lore or when the user asks for a suggestion.
---

# Suggest a feature

1. Call `read_feature_list`, then `read_backlog`.
2. Confirm the idea is not already built, planned, or on the backlog.
3. Write one suggestion with exactly these fields:
   - Feature / Concept Name
   - Source & Lore Inspiration
   - Minecraft Translation
   - Why It Fits / Gap Filled
   - Priority (High/Medium/Low)
4. Call `append_backlog` with those fields. Keep each field a short paraphrase.
5. If the tool reports a duplicate, do not rephrase the same idea to force it through.
