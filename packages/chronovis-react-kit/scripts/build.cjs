const { execFileSync } = require("node:child_process");
const { rmSync, cpSync } = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
rmSync(path.join(root, "dist"), { recursive: true, force: true });
execFileSync(process.execPath, [require.resolve("typescript/bin/tsc"), "-p", path.join(root, "tsconfig.build.json")], { stdio: "inherit", cwd: root });
cpSync(path.join(root, "src/styles"), path.join(root, "dist/styles"), { recursive: true });
