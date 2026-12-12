import { existsSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const PRETTIER_EXTS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".json"]);
const ESLINT_EXTS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs"]);

function finish() {
  process.stdout.write("{}\n");
  process.exit(0);
}

try {
  let raw = "";
  for await (const chunk of process.stdin) {
    raw += chunk;
  }
  if (!raw.trim()) finish();

  const payload = JSON.parse(raw);
  if (payload?.error) finish();

  const filePath = payload?.toolCall?.args?.Path;
  if (typeof filePath !== "string" || !filePath || !existsSync(filePath)) {
    finish();
  }

  const root = process.cwd();
  if (!existsSync(path.join(root, "package.json")) || !existsSync(path.join(root, "node_modules"))) {
    finish();
  }

  const normalized = filePath.replace(/\\/g, "/");
  if (
    normalized.includes("/node_modules/") ||
    normalized.includes("/src/shared/api/generated/") ||
    normalized.includes("/.agent/") ||
    normalized.includes("/.agents/")
  ) {
    finish();
  }

  const ext = path.extname(filePath).toLowerCase();
  if (!PRETTIER_EXTS.has(ext)) finish();

  const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";
  spawnSync(npxCmd, ["--no-install", "prettier", "--write", filePath], {
    cwd: root,
    stdio: "ignore",
    timeout: 10000,
  });

  if (ESLINT_EXTS.has(ext)) {
    spawnSync(npxCmd, ["--no-install", "eslint", "--fix", filePath], {
      cwd: root,
      stdio: "ignore",
      timeout: 10000,
    });
  }
} catch {
  // Fail-open: hook xatosi agent ishini to'xtatmasligi kerak.
}

finish();
