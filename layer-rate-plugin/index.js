// OpenCode V2 plugin: registers skills/quote/SKILL.md with the Claude Code placeholders filled in.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const skillFile = path.join(here, "skills", "quote", "SKILL.md");
// Forward slashes so the path survives bash double quotes on Windows; node accepts them.
const slash = (p) => p.replaceAll("\\", "/");

export function dataDir(options = {}) {
  return options.dataDir ?? path.join(os.homedir(), ".config", "opencode", "layer-rate");
}

export function renderSkill(text, options = {}) {
  return text
    .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "")
    .replaceAll("${CLAUDE_PLUGIN_ROOT}", slash(here))
    .replaceAll("${CLAUDE_PLUGIN_DATA}", slash(dataDir(options)))
    .replace(/\$\{user_config\.(\w+)\}/g, (_, key) => String(options[key] ?? ""));
}

async function setup(ctx) {
  if (!ctx?.skill?.transform) return; // OpenCode V1 hosts are not supported
  try {
    const options = ctx.options ?? {};
    const text = fs.readFileSync(skillFile, "utf8");
    fs.mkdirSync(dataDir(options), { recursive: true });
    await ctx.skill.transform((draft) =>
      draft.add({
        id: "layer-rate-quote",
        name: "layer-rate-quote",
        description: text.match(/^description:\s*(.+)$/m)[1],
        path: skillFile,
        content: renderSkill(text, options),
      }),
    );
  } catch (err) {
    // Never break OpenCode startup: one failing plugin takes the whole plugin generation down.
    console.error("[layer-rate] skill registration failed:", err);
  }
}

export default { id: "layer-rate", setup };
