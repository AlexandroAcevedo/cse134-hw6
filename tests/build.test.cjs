const assert = require("node:assert/strict");
const { readdirSync, readFileSync, existsSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { HtmlValidate } = require("html-validate");
const projects = require("../src/_data/projects.json");

const out = "_site";
const pages = readdirSync(out, { recursive: true }).filter((path) => path.endsWith(".html"));
const read = (path) => readFileSync(join(out, path), "utf8");
const index = read("projects/index.html");
const validation = new HtmlValidate({ extends: ["html-validate:document", "html-validate:standard"], rules: { "require-sri": "off" } });

test("home and migrated pages share the same footer and navigation", () => {
  for (const path of ["index.html", "about/index.html", "projects/index.html", "experience/index.html", "contact/index.html"]) {
    assert.match(read(path), /<nav aria-label="Main">/);
    assert.match(read(path), /Built with Eleventy for CSE 134B/);
    assert.match(read(path), /Skip to content/);
    assert.equal((read(path).match(/<h1\b/g) || []).length, 1);
  }
});

test("all structured entries produce a linked, populated detail", () => {
  assert.ok(projects.length >= 3);
  assert.equal(new Set(projects.map(({ slug }) => slug)).size, projects.length);
  for (const { slug, title } of projects) {
    const detail = read(`projects/${slug}/index.html`);
    assert.ok(index.includes(`href="/projects/${slug}/"`), slug);
    assert.ok(index.includes(title), title);
    assert.match(detail, /href="\/projects\/">← All projects/);
    assert.ok(detail.includes(`<h1>${title}</h1>`), title);
  }
});

test("all generated pages validate and every internal href or src resolves", async () => {
  for (const path of pages) {
    const html = read(path);
    const report = await validation.validateString(html, path);
    assert.ok(report.valid, JSON.stringify(report.results, null, 2).slice(0, 4200));
    for (const [, url] of html.matchAll(/\b(?:href|src)="(\/(?!\/)[^"#?]*)"/g)) {
      const candidate = join(out, url);
      assert.ok(existsSync(url.endsWith("/") ? join(candidate, "index.html") : candidate), `${path}: ${url}`);
    }
  }
});
