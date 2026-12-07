import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { markedSection, renderMarkdown } from "../scripts/markdown.mjs";

describe("renderMarkdown", () => {
  it("renders headings, paragraphs and inline marks, shifting heading levels", () => {
    const html = renderMarkdown("# Title\n\nSome **bold**, *italic*, `code` and [a link](https://example.com).", { headingOffset: 1 });
    assert.match(html, /<h2>Title<\/h2>/);
    assert.match(html, /<strong>bold<\/strong>/);
    assert.match(html, /<em>italic<\/em>/);
    assert.match(html, /<code>code<\/code>/);
    assert.match(html, /<a href="https:\/\/example.com">a link<\/a>/);
  });

  it("renders lists, tables, quotes and fenced code", () => {
    const html = renderMarkdown("- one\n- two\n\n1. first\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n> quoted\n\n```\n<b>raw</b>\n```");
    assert.match(html, /<ul><li>one<\/li><li>two<\/li><\/ul>/);
    assert.match(html, /<ol><li>first<\/li><\/ol>/);
    assert.match(html, /<th>A<\/th>.*<td>2<\/td>/);
    assert.match(html, /<blockquote><p>quoted<\/p><\/blockquote>/);
    assert.match(html, /<pre><code>&lt;b&gt;raw&lt;\/b&gt;<\/code><\/pre>/);
  });

  it("escapes HTML and drops unsafe links and comments", () => {
    const html = renderMarkdown("<script>x</script> [bad](javascript:alert(1)) <!-- hidden -->");
    assert.doesNotMatch(html, /<script>|javascript:|hidden/);
    assert.match(html, /&lt;script&gt;/);
  });
});

describe("markedSection", () => {
  it("returns the text between a skill's markers, or null", () => {
    const source = "# Identity Audit\n<!-- ds-skills:voice-and-tone:start -->\n## Voice & tone\nWarm.\n<!-- ds-skills:voice-and-tone:end -->";
    assert.equal(markedSection(source, "ds-skills:voice-and-tone"), "## Voice & tone\nWarm.");
    assert.equal(markedSection(source, "ds-skills:visual-identity"), null);
  });
});
