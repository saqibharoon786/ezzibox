import { spawn } from "node:child_process";

const child = spawn("npx", ["tsx", "backend/src/index.ts"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, SERVE_WEB: "1", PORT: process.env["PORT"] ?? "8080" },
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
