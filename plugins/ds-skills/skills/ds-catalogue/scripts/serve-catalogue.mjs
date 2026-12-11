#!/usr/bin/env node
// Copied from shared/scripts/serve-catalogue.mjs in ds-skills (github.com/deeleman/ds-skills). Do not edit this copy: change the source there.
// Serves the token catalogue in Edit Mode: the page build-catalogue.mjs
// writes, plus a small local API that previews token edits (Dependent Tokens,
// contrast pairs, the CSS to show them live) and applies them to the token
// source files. Commit the result with /ds-sync.
//
// Usage:
//   node serve-catalogue.mjs <tokens entry> --brand <brand entry> --out <directory> [--port 0]
//     [any other build-catalogue.mjs option]
//
// Listens on 127.0.0.1 only and prints the page's address, which carries a
// session key every API call must send back, so other pages open in the
// browser cannot drive it. On Apply it writes the edited literals, runs the
// project's `tokens:build` script when there is one, and rewrites
// <directory>/index.html so the static catalogue stays current.
//
//   GET  /              the catalogue, in Edit Mode
//   GET  /api/model     every token: its tier, kind, editability and re-point targets
//   POST /api/preview   { edits } -> { dependents, pairs, errors, invalid, css }
//   POST /api/apply     { edits, acceptFailures } -> { changes, build } or 409 { failing }
//   POST /api/shutdown

import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join, resolve } from "node:path";
import { buildCatalogue, readOptions } from "./build-catalogue.mjs";
import { isMain } from "./cli.mjs";
import { emitCss } from "./emit-css.mjs";
import { allowedTargets, dependents } from "./graph.mjs";
import { applyEdits, formatValue, locate, sourceMap } from "./source-edit.mjs";
import { isReference, loadTokenSetFresh, resolveReference, walkLeaves } from "./tokens.mjs";
import { validate } from "./validate.mjs";

const isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const COLOR_PATH = /^(?:color\.|brand\.color\.)/;

// Where a token's value lives in a loaded set: the object holding it and its key.
function slot(set, { tier, path }) {
  const keys = path.split(".");
  let tree = tier === "brand" ? set.brand : set[tier];
  if (tier === "brand") keys.shift();
  for (const key of keys.slice(0, -1)) {
    if (!isPlainObject(tree)) return null;
    tree = tree[key];
  }
  return isPlainObject(tree) && keys.at(-1) in tree ? { parent: tree, key: keys.at(-1) } : null;
}

/**
 * A copy of a token set with edits applied in memory. Returns { set, invalid }
 * where invalid lists the edits that could not be applied and why.
 */
export function withEdits(set, edits) {
  const next = structuredClone(set);
  const invalid = [];
  for (const edit of edits) {
    const found = slot(next, edit);
    if (!found) {
      invalid.push({ path: edit.path, error: "no such token" });
      continue;
    }
    const current = found.parent[found.key];
    const formatted = formatValue(edit, edit.value, isPlainObject(current) && "ref" in current ? current.ref : current);
    if (formatted.error) invalid.push({ path: edit.path, error: formatted.error });
    else if (isPlainObject(current) && "ref" in current) found.parent[found.key] = { ...current, ref: formatted.value };
    else found.parent[found.key] = formatted.value;
  }
  return { set: next, invalid };
}

function resolvedIn(set, tier, path, mode) {
  const found = slot(set, { tier, path });
  const reference = found?.parent[found.key];
  if (!isReference(reference)) return undefined;
  const resolved = resolveReference(set, reference, mode);
  if (resolved.error) return undefined;
  if (resolved.composite) {
    // A Text Variant: its resolved fields, the first font of a stack standing for it.
    const fields = [];
    walkLeaves(resolved.value, (field, leaf) => {
      const value = resolveReference(set, leaf, mode).value;
      fields.push(`${field} ${Array.isArray(value) ? value[0] : value}`);
    }, { referencing: true });
    return fields.join(" · ");
  }
  const value = isPlainObject(resolved.value) && "web" in resolved.value ? resolved.value.web : resolved.value;
  return resolved.alpha === undefined ? value : `${value} @ ${resolved.alpha}`;
}

/**
 * The impact of a list of edits on a token set: what the catalogue's edit
 * overlay shows. `focus` adds the tokens the overlay is open on, so their
 * Dependent Tokens are listed before anything is changed.
 */
export function preview(set, edits, { modes, focus = [] }) {
  const { set: next, invalid } = withEdits(set, edits);
  const found = new Map();
  for (const edit of [...edits, ...focus]) {
    // Re-pointing changes the graph, so look in both the old and the new one.
    for (const graph of [set, next]) {
      for (const dependent of dependents(graph, edit, { modes })) found.set(`${dependent.tier}:${dependent.path}`, dependent);
    }
    if (edit.tier === "semantic" || edit.tier === "component") found.set(`${edit.tier}:${edit.path}`, { tier: edit.tier, path: edit.path });
  }
  const rows = [...found.values()].map(({ tier, path }) => {
    const byMode = Object.fromEntries(modes.map((mode) => [mode, { before: resolvedIn(set, tier, path, mode), after: resolvedIn(next, tier, path, mode) }]));
    return { tier, path, modes: byMode, changed: Object.values(byMode).some(({ before, after }) => before !== after) };
  });

  const before = validate(set, { modes });
  const after = validate(next, { modes });
  const semantic = new Set(rows.filter(({ tier }) => tier === "semantic").map(({ path }) => path));
  const key = ({ fg, bg, mode }) => `${fg}|${bg}|${mode}`;
  const was = new Map(before.pairs.map((pair) => [key(pair), pair]));
  const pairs = after.pairs
    .filter(({ fg, bg }) => semantic.has(fg) || semantic.has(bg))
    .map((pair) => ({ fg: pair.fg, bg: pair.bg, mode: pair.mode, min: pair.min, before: was.get(key(pair))?.ratio, after: pair.ratio, passedBefore: was.get(key(pair))?.pass, pass: pair.pass }))
    .toSorted((a, b) => Number(a.pass) - Number(b.pass));
  const known = new Set(before.errors);
  return {
    dependents: rows,
    pairs,
    errors: after.errors.filter((error) => !known.has(error)),
    invalid,
    css: edits.length > invalid.length ? emitCss(next, { modes, source: "the edits being previewed" }) : "",
  };
}

/** Every token the editor can show, keyed as the page keys its slots. */
export function editModel(set, map) {
  const entries = {};
  const add = (key, field) => (entries[key] ??= { fields: [] }).fields.push(field);
  const field = (tier, path, value, label = path) => {
    const at = locate(map, { tier, path });
    const kind = isReference(value) && (tier === "semantic" || tier === "component") ? "reference" : COLOR_PATH.test(path) ? "color" : typeof value === "number" ? "number" : "text";
    const base = { tier, path, label, kind, value: isPlainObject(value) && "ref" in value ? value.ref : value };
    if (at.reason) return { ...base, value: typeof base.value === "string" || typeof base.value === "number" ? base.value : JSON.stringify(base.value), editable: false, reason: at.reason };
    if (isPlainObject(value) && "dark" in value && (tier === "semantic" || tier === "component")) base.label = `${path} (light; dark is an Override)`;
    return { ...base, editable: true, ...(kind === "reference" && { targets: allowedTargets(set, { tier, path }) }) };
  };
  walkLeaves(set.primitive, (path, value) => add(path, field("primitive", path, value)));
  if (set.brand) {
    walkLeaves({ brand: set.brand }, (path, value) => {
      if (isPlainObject(value) && "light" in value && "dark" in value) {
        for (const mode of ["light", "dark"]) add(path, field("brand", `${path}.${mode}`, value[mode], mode));
      } else add(path, field("brand", path, value));
    });
  }
  walkLeaves(set.semantic, (path, value) => add(path, field("semantic", path, value)), { referencing: true });
  for (const [name, tree] of Object.entries(set.component)) {
    walkLeaves(tree, (path, value) => add(`component:${name}.${path}`, field("component", `${name}.${path}`, value)), { referencing: true });
  }
  return entries;
}

// The nearest package.json above the token files that defines tokens:build.
function buildScriptFolder(from) {
  for (let folder = resolve(from); ; folder = dirname(folder)) {
    const manifest = join(folder, "package.json");
    if (existsSync(manifest) && JSON.parse(readFileSync(manifest, "utf8")).scripts?.["tokens:build"]) return folder;
    if (dirname(folder) === folder) return null;
  }
}

/** Starts the Edit Mode server. Resolves to { url, server }. */
export function serveCatalogue({ entry, brand, out, options, port = 0, session = randomBytes(16).toString("hex"), log = () => {} }) {
  let set = loadTokenSetFresh(entry, brand);
  const map = sourceMap(entry, brand);
  const page = () => buildCatalogue(set, options).replace('<meta name="generator"', '<meta name="ds-skills:edit" content="on">\n<meta name="generator"');

  function apply(edits, acceptFailures) {
    const result = preview(set, edits, options);
    if (result.invalid.length) return [400, { error: result.invalid.map(({ path, error }) => `${path}: ${error}`).join("; ") }];
    const failing = result.pairs.filter((pair) => !pair.pass && pair.passedBefore !== false);
    if (failing.length && !acceptFailures) return [409, { failing }];
    const changes = applyEdits(map, edits);
    set = loadTokenSetFresh(entry, brand);
    const folder = buildScriptFolder(dirname(entry));
    let build = "no tokens:build script";
    if (folder) {
      try {
        execFileSync(process.platform === "win32" ? "npm.cmd" : "npm", ["run", "--silent", "tokens:build"], { cwd: folder, stdio: "pipe" });
        build = "tokens:build ran";
      } catch (error) {
        build = `tokens:build failed: ${String(error.stderr || error.message).trim()}`;
      }
    }
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, "index.html"), buildCatalogue(set, options));
    log(`Applied ${changes.length} edit(s): ${changes.map(({ path, before, after }) => `${path} ${before} -> ${after}`).join(", ")}. ${build}.`);
    return [200, { changes, build, failing }];
  }

  const server = createServer((request, response) => {
    const send = (status, body, type = "application/json") => {
      response.writeHead(status, { "content-type": `${type}; charset=utf-8`, "cache-control": "no-store" });
      response.end(type === "application/json" ? JSON.stringify(body) : body);
    };
    // Only this machine's own address, so a page served elsewhere cannot rebind to it.
    const { port: listening } = server.address();
    if (![`127.0.0.1:${listening}`, `localhost:${listening}`].includes(request.headers.host)) return send(403, { error: "forbidden host" });
    const url = new URL(request.url, `http://${request.headers.host}`);
    if (request.method === "GET" && url.pathname === "/") return send(200, page(), "text/html");
    if (!url.pathname.startsWith("/api/")) return send(404, { error: "not found" });
    if (request.headers["x-ds-session"] !== session) return send(401, { error: "missing or wrong session key; open the address serve-catalogue printed" });

    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1 << 20) request.destroy();
    });
    request.on("end", () => {
      try {
        const input = body ? JSON.parse(body) : {};
        const edits = Array.isArray(input.edits) ? input.edits : [];
        if (request.method === "GET" && url.pathname === "/api/model") return send(200, { entries: editModel(set, map) });
        if (request.method === "POST" && url.pathname === "/api/preview") return send(200, preview(set, edits, { ...options, focus: Array.isArray(input.focus) ? input.focus : [] }));
        if (request.method === "POST" && url.pathname === "/api/apply") return send(...apply(edits, input.acceptFailures === true));
        if (request.method === "POST" && url.pathname === "/api/shutdown") {
          send(200, { ok: true });
          return server.close();
        }
        send(404, { error: "not found" });
      } catch (error) {
        send(500, { error: error.message });
      }
    });
  });

  return new Promise((done) => {
    server.listen(port, "127.0.0.1", () => done({ server, url: `http://127.0.0.1:${server.address().port}/?t=${session}`, session }));
  });
}

async function main(argv) {
  const { entry, brand, out, options, usage } = readOptions(argv, ["--port"]);
  if (usage) {
    console.error(`Usage: node serve-catalogue.mjs ${usage} [--port 0]`);
    process.exit(2);
  }
  const port = argv.includes("--port") ? Number(argv[argv.indexOf("--port") + 1]) : 0;
  const { url } = await serveCatalogue({ entry, brand, out, options, port, log: (line) => console.log(line) });
  console.log(`Edit Mode: ${url}\nStop with Ctrl+C. Commit applied edits with /ds-sync.`);
}

if (isMain(import.meta.url)) await main(process.argv.slice(2));
