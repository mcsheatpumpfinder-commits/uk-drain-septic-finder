import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const source = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const target = "/tmp/uk-drain-septic-finder-build";

// The project lives under a folder named "drain#". Webpack and Turbopack treat "#"
// as a module-id marker, so `next build` has to run from a path that does not contain it.
if (!source.includes("#")) {
  const local = spawnSync("npx", ["next", "build"], { cwd: source, stdio: "inherit" });
  process.exit(local.status ?? 1);
}

fs.rmSync(target, { recursive: true, force: true });
fs.mkdirSync(target, { recursive: true });

function run(command, args, cwd = source) {
  const result = spawnSync(command, args, { cwd, stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run("rsync", ["-a", "--exclude", "node_modules", "--exclude", ".next", "--exclude", "out", `${source}/`, `${target}/`]);
run("npm", ["ci"], target);
run("npx", ["next", "build"], target);

fs.rmSync(path.join(source, "out"), { recursive: true, force: true });
run("rsync", ["-a", `${target}/out/`, `${path.join(source, "out")}/`]);
