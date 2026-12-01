import { it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import plugin from "../index.js";

it("registers the quote skill for OpenCode with placeholders filled", async () => {
  const added = [];
  const dataDir = path.join(os.tmpdir(), "layer-rate-opencode-test");
  await plugin.setup({
    options: { currency: "EUR", dataDir },
    skill: { transform: async (fn) => fn({ add: (s) => added.push(s) }) },
  });
  expect(added).toHaveLength(1);
  const { id, description, path: file, content } = added[0];
  expect(id).toBe("layer-rate-quote");
  expect(description).toMatch(/FDM 3D print/);
  expect(fs.existsSync(file)).toBe(true);
  expect(content.startsWith("---")).toBe(false);
  expect(content).not.toMatch(/\$\{CLAUDE_PLUGIN_(ROOT|DATA)\}|\$\{user_config\.\w+\}/);
  expect(content).toContain("Currency: `EUR`");
  expect(content).toContain(dataDir.replaceAll("\\", "/") + "/printers.json");
  const cli = content.match(/node "([^"]+\/cli\/layer-rate\.mjs)"/)[1];
  expect(fs.existsSync(cli)).toBe(true);
  expect(fs.existsSync(dataDir)).toBe(true);
});
