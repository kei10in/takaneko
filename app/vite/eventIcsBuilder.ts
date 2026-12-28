import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { Plugin } from "vite";

export const eventIcsBuilder = (): Plugin => ({
  name: "takanekono/build-event-ics",
  applyToEnvironment: (environment) => environment.name == "client",
  buildStart() {
    // Vite が public ディレクトリーをコピーする前に生成する。
    const script = resolve(import.meta.dirname, "..", "..", "scripts", "build-event-ics.ts");
    execFileSync(process.execPath, ["--import", "tsx", script], { stdio: "inherit" });
  },
});
