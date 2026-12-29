import { spawn } from "node:child_process";

function run(args, env) {
  return spawn("npx", args, {
    stdio: "inherit",
    shell: true,
    env: { ...process.env, ...env },
  });
}

const api = run(["tsx", "watch", "backend/src/index.ts"], { PORT: "3001" });
const web = run(["vite", "--config", "frontend/vite.config.ts"], {});

function stop() {
  api.kill();
  web.kill();
  process.exit(0);
}

process.on("SIGINT", stop);
process.on("SIGTERM", stop);
