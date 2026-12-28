// Turns the `tsx` examples on the site's Components pages into files that
// typecheck.mjs compiles inside a design system folder, so an example using a
// renamed prop or token fails CI. A fence is either a whole module or one JSX
// expression, and can be marked:
//   ```tsx native   uses the React Native components
//   ```tsx error    each line is one element that must not compile

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { repo } from "./design-system.mjs";

const pages = join(repo, "web", "src", "content", "components");
const PRIMITIVES = 'import { Box, Column, Flex, Row, Text, TextInput } from "@acme/design-system/components";\n';

/** The examples in one page, as `{ file, code }`. File names carry the page and line, so tsc errors point back to it. */
export function examplesIn(page, markdown) {
  const examples = [];
  for (const match of markdown.matchAll(/^```tsx([^\n]*)\n([\s\S]*?)^```$/gm)) {
    const flags = match[1].trim().split(/\s+/).filter(Boolean);
    const unknown = flags.find((flag) => flag !== "native" && flag !== "error");
    if (unknown) throw new Error(`${page}.md: unknown example mark "${unknown}"`);
    const native = flags.includes("native");
    // Stylesheets are built by the user's bundler; there is nothing to check.
    const source = match[2].replace(/^import "[^"]+\.css";\n/gm, "").trim();
    if (!source) continue;

    let code;
    if (flags.includes("error")) {
      const lines = source.split("\n").filter((line) => line.trim());
      code = PRIMITIVES + lines.map((line, i) => `// @ts-expect-error\nexport const example${i} = ${line};`).join("\n");
    } else if (/^(import|export) /m.test(source)) code = source;
    else code = `${PRIMITIVES}export const example = (\n${source}\n);`;

    const line = markdown.slice(0, match.index).split("\n").length;
    examples.push({
      file: `docs-${page}-line-${line}.tsx`,
      code: `${code
        .replaceAll('"@acme/design-system/components"', `"./components/${native ? "native" : "web"}/index.ts"`)
        .replaceAll('"@acme/design-system/theme"', `"./theme/index${native ? ".native" : ""}.ts"`)}\n`,
    });
  }
  return examples;
}

/** Every example on the Components pages. */
export function docExamples() {
  return readdirSync(pages)
    .filter((file) => file.endsWith(".md"))
    .flatMap((file) => examplesIn(file.replace(/\.md$/, ""), readFileSync(join(pages, file), "utf8")));
}
