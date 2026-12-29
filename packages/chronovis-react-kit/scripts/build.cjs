const { execFileSync } = require("node:child_process");
const { rmSync, cpSync, readFileSync, writeFileSync, readdirSync } = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const esm = path.join(dist, "esm");
const config = path.join(root, "tsconfig.build.json");
const tsc = require.resolve("typescript/bin/tsc");
function compile(args = []) {
  execFileSync(process.execPath, [tsc, "-p", config, ...args], { stdio: "inherit", cwd: root });
}
rmSync(dist, { recursive: true, force: true });
compile();
compile(["--module", "ES2022", "--moduleResolution", "Bundler", "--outDir", esm]);
// TypeScript's bundler resolution leaves extensionless relative specifiers. Make
// the corresponding emitted file paths explicit for native Node ESM.
function qualifyImports(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) { qualifyImports(file); continue; }
    if (!file.endsWith(".js") && !file.endsWith(".d.ts")) continue;
    const code = readFileSync(file, "utf8");
    const ast = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, file.endsWith(".d.ts") ? ts.ScriptKind.TS : ts.ScriptKind.JS);
    const edits = [];
    function visit(node) {
      let specifier;
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) specifier = node.moduleSpecifier;
      else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) specifier = node.arguments[0];
      if (specifier && ts.isStringLiteral(specifier) && /^\.\.?\//.test(specifier.text) && !path.extname(specifier.text)) {
        edits.push({ at: specifier.getEnd() - 1, value: ".js" });
      }
      ts.forEachChild(node, visit);
    }
    visit(ast);
    let output = code;
    for (const edit of edits.sort((a,b)=>b.at-a.at)) output = output.slice(0,edit.at) + edit.value + output.slice(edit.at);
    writeFileSync(file, output);
  }
}
qualifyImports(esm);
writeFileSync(path.join(esm, "package.json"), '{"type":"module"}\n');
cpSync(path.join(root, "src/styles"), path.join(dist, "styles"), { recursive: true });
